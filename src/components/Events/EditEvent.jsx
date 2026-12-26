import { Link, useNavigate } from 'react-router-dom';

import Modal from '../UI/Modal.jsx';
import EventForm from './EventForm.jsx';
import {useParams} from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { fetchEvent, updateEvent } from '../../utils/http.js';
import LoadingIndicator from '../UI/LoadingIndicator.jsx';

export default function EditEvent() {
  const navigate = useNavigate();
  const params = useParams();
  const eventId = params.id;

  const { data, isPending, isError, error} = useQuery({ 
     queryKey: ['event-details', eventId],
    queryFn: ({signal}) => fetchEvent({id:eventId, signal: signal}),
  })

  const {mutate } = useMutation({
    mutationFn: updateEvent,
  });


  function handleSubmit(formData) {
    mutate({id: eventId, event: formData});
  }

  function handleClose() {
    navigate('../');
  }

  let content;
  if(isPending) {
    content = <div className="center"><LoadingIndicator /></div>;
  }

  if(isError) {
    content = <p className="error-text">{error.info?.message}</p>
  }

  if(data) {
    content = <EventForm inputData={data} onSubmit={handleSubmit}>
        <Link to="../" className="button-text">
          Cancel
        </Link>
        <button type="submit" className="button">
          Update
        </button>
      </EventForm>
  }

  return (
    <Modal onClose={handleClose}>
    {content}
    </Modal>
  );
}
